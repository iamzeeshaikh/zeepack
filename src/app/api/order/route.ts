import nodemailer from "nodemailer";
import { NextResponse } from "next/server";

import { getCategoryBySlug } from "@/data/categories";
import { getUnitPrice } from "@/data/pricing";
import { getProductStyleBySlug } from "@/data/product-styles";
import { siteConfig } from "@/data/site";
import { FORM_RECIPIENTS } from "@/lib/form-mail";

type OrderItem = {
  name: string;
  slug: string;
  price: number;
  qty: number;
};

type OrderBody = {
  customer: {
    name: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    state?: string;
    postcode?: string;
    notes?: string;
  };
  items: OrderItem[];
  subtotal: number;
};

function createTransporter() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === "true",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

function esc(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const MAX_LINE_QTY = 100000;

// The browser's price/subtotal are never trusted: every line is re-priced from
// the same data the product pages and the Merchant feed render prices from.
function priceLine(slug: unknown, qtyRaw: unknown) {
  if (typeof slug !== "string") return null;
  const category = getCategoryBySlug(slug);
  const style = category ? undefined : getProductStyleBySlug(slug);
  if (!category && !style) return null;

  const price = category
    ? getUnitPrice(category)
    : getUnitPrice({ slug: style!.slug, title: style!.title, materials: style!.materialOptions });
  const name = category ? category.name : style!.title;
  const qty = Math.min(MAX_LINE_QTY, Math.max(1, Math.trunc(Number(qtyRaw)) || 1));

  return { slug, name, price, qty, line: price * qty };
}

export async function POST(request: Request) {
  let body: OrderBody;
  try {
    body = (await request.json()) as OrderBody;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const { customer, items } = body ?? {};
  if (
    !customer?.name ||
    !customer?.phone ||
    !customer?.address ||
    !Array.isArray(items) ||
    items.length === 0
  ) {
    return NextResponse.json(
      { error: "Please provide your details and at least one item." },
      { status: 400 }
    );
  }

  const priced = items.slice(0, 50).map((it) => priceLine(it?.slug, it?.qty));
  if (priced.some((line) => line === null)) {
    return NextResponse.json(
      { error: "One of the items in your cart is no longer available. Please remove it and try again." },
      { status: 400 }
    );
  }
  const lines = priced as NonNullable<(typeof priced)[number]>[];
  const subtotal = lines.reduce((sum, line) => sum + line.line, 0);

  const orderRef = `ZP-${Date.now().toString(36).toUpperCase()}`;

  const rows = lines
    .map(
      (it) =>
        `<tr><td style="padding:6px 10px;border:1px solid #eee">${esc(it.name)}</td><td style="padding:6px 10px;border:1px solid #eee;text-align:center">${esc(it.qty)}</td><td style="padding:6px 10px;border:1px solid #eee;text-align:right">$${it.price.toFixed(2)}</td><td style="padding:6px 10px;border:1px solid #eee;text-align:right">$${it.line.toFixed(2)}</td></tr>`
    )
    .join("");

  const html = `
    <h2>New COD Order &mdash; ${orderRef}</h2>
    <p><strong>Payment:</strong> Cash on Delivery</p>
    <h3>Customer</h3>
    <p>
      ${esc(customer.name)}<br/>
      ${esc(customer.phone)}${customer.email ? " &middot; " + esc(customer.email) : ""}<br/>
      ${esc(customer.address)}, ${esc(customer.city)}${customer.state ? ", " + esc(customer.state) : ""} ${esc(customer.postcode ?? "")}
    </p>
    ${customer.notes ? `<p><strong>Notes:</strong> ${esc(customer.notes)}</p>` : ""}
    <h3>Items</h3>
    <table style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:14px">
      <thead>
        <tr>
          <th style="padding:6px 10px;border:1px solid #eee;text-align:left">Product</th>
          <th style="padding:6px 10px;border:1px solid #eee">Qty</th>
          <th style="padding:6px 10px;border:1px solid #eee;text-align:right">Unit</th>
          <th style="padding:6px 10px;border:1px solid #eee;text-align:right">Line</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
    <p style="font-size:16px"><strong>Estimated subtotal: $${subtotal.toFixed(2)}</strong></p>
    <p style="color:#666;font-size:12px">Per-unit prices are starting estimates; final quote is confirmed after artwork review.</p>
  `;

  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to: [...FORM_RECIPIENTS],
      replyTo: typeof customer.email === "string" ? customer.email.replace(/[\r\n]+/g, " ").trim() || undefined : undefined,
      subject: `New COD order ${orderRef} — ${String(customer.name).replace(/[\r\n]+/g, " ").slice(0, 80)}`,
      html,
    });
    return NextResponse.json({ ok: true, orderRef, subtotal: Number(subtotal.toFixed(2)) });
  } catch (error) {
    console.error("Order email failed", error);
    return NextResponse.json(
      { error: "Could not place the order. Please call us to confirm." },
      { status: 500 }
    );
  }
}

# DB Schema v1 (PostgreSQL)

Conventions:
- IDs: `uuid` PK (`gen_random_uuid()`)
- Timestamps: `created_at`, `updated_at` (`timestamptz`)
- Soft delete when needed: `deleted_at`
- Monetary fields: `numeric(12,2)` + currency code
- Status fields as `text` with constrained enum checks or DB enums

## 1) Auth

## users
- id (PK), email (unique), password_hash, first_name, last_name, is_active, email_verified_at
- indexes: unique(email), idx_users_is_active

## roles
- id, name (unique), description

## permissions
- id, key (unique), description

## user_roles
- user_id (FK users), role_id (FK roles), PK(user_id, role_id)

## role_permissions
- role_id (FK roles), permission_id (FK permissions), PK(role_id, permission_id)

## refresh_tokens
- id, user_id, token_hash, expires_at, revoked_at, user_agent, ip_address
- indexes: idx_refresh_tokens_user_id, idx_refresh_tokens_expires_at

## sessions
- id, user_id, session_type, expires_at, revoked_at

---

## 2) Catalog

## categories
- id, parent_id (self FK), name, slug (unique), is_active, sort_order

## products
- id, name, slug (unique), description, status (`draft|published`), brand_id (nullable), published_at
- indexes: idx_products_status, idx_products_published_at

## product_variants
- id, product_id, sku (unique), title, barcode, weight, is_active

## product_categories
- product_id, category_id, PK(product_id, category_id)

## attributes
- id, code (unique), name, scope (`product|variant`)

## attribute_values
- id, attribute_id, value

## variant_attribute_values
- variant_id, attribute_value_id, PK(variant_id, attribute_value_id)

## product_media
- id, product_id, url, alt_text, sort_order, type

---

## 3) Inventory

## stock_items
- id, variant_id (unique FK), quantity_on_hand, quantity_reserved, low_stock_threshold

## stock_movements
- id, variant_id, type (`adjust|reserve|release|sale|return`), quantity_delta, reason, reference_id

## stock_reservations
- id, variant_id, cart_id/order_id nullable refs, quantity, expires_at, released_at
- indexes: idx_stock_res_expiry, idx_stock_res_variant

---

## 4) Pricing & Promotions

## price_lists
- id, name, currency, is_default, starts_at, ends_at

## variant_prices
- id, variant_id, price_list_id, amount, compare_at_amount, tax_inclusive

## coupons
- id, code (unique), discount_type, discount_value, max_uses, per_user_limit, starts_at, ends_at, is_active

## promotions
- id, name, priority, stackable, starts_at, ends_at, is_active

## promotion_rules
- id, promotion_id, rule_type, rule_payload (jsonb)

## promotion_redemptions
- id, promotion_id/coupon_id, user_id, order_id, redeemed_at

---

## 5) Cart & Checkout

## carts
- id, user_id nullable, guest_token nullable, currency, status (`active|converted|abandoned`)
- indexes: idx_carts_user_id, idx_carts_guest_token

## cart_items
- id, cart_id, variant_id, quantity, unit_price_snapshot

## cart_coupons
- cart_id, coupon_id, PK(cart_id, coupon_id)

## addresses
- id, user_id nullable, line1, line2, city, state, postal_code, country, phone, type

## checkout_sessions
- id, cart_id, billing_address_id, shipping_address_id, shipping_method_id, status, expires_at

## checkout_totals_snapshots
- id, checkout_session_id, subtotal, discount_total, tax_total, shipping_total, grand_total, currency

---

## 6) Orders

## orders
- id, order_number (unique), user_id nullable, email, status, payment_status, fulfillment_status, currency
- financials: subtotal, discount_total, tax_total, shipping_total, grand_total

## order_items
- id, order_id, variant_id, product_name_snapshot, sku_snapshot, quantity, unit_price, line_total

## order_status_history
- id, order_id, from_status, to_status, changed_by, reason, created_at

## refunds
- id, order_id, payment_transaction_id nullable, amount, reason, status

## returns
- id, order_id, status, reason, requested_at, resolved_at

---

## 7) Payments

## payment_transactions
- id, order_id, provider, provider_payment_id, type (`intent|charge|refund`), status, amount, currency

## payment_events
- id, payment_transaction_id, event_type, payload (jsonb), processed_at

## webhook_events
- id, provider, external_event_id, signature_valid, payload (jsonb), processed_at, status
- unique(provider, external_event_id)

## idempotency_keys
- id, key (unique), scope, request_hash, response_snapshot (jsonb), expires_at

---

## 8) Shipping

## shipping_methods
- id, code (unique), name, carrier, is_active, config (jsonb)

## shipments
- id, order_id, shipping_method_id, provider_shipment_id, tracking_number, status, label_url

## tracking_events
- id, shipment_id, status, description, location, event_time

---

## 9) Content

## pages
- id, slug (unique), title, body_json (jsonb), status, published_at

## banners
- id, code, title, image_url, target_url, is_active, starts_at, ends_at, sort_order

## menus
- id, code (unique), items_json (jsonb), is_active

## seo_metadata
- id, entity_type, entity_id, title, description, canonical_url, robots
- unique(entity_type, entity_id)

---

## 10) System

## settings
- id, key (unique), value_json (jsonb), visibility (`public|private`)

## feature_flags
- id, key (unique), enabled, payload_json (jsonb)

## audit_logs
- id, actor_user_id, action, resource_type, resource_id, before_json (jsonb), after_json (jsonb), ip, user_agent

## outbox_events
- id, aggregate_type, aggregate_id, event_type, payload (jsonb), published_at nullable

---

## 11) Required Indexes (minimum)

- products: (slug), (status, published_at)
- product_variants: (sku), (product_id)
- categories: (slug), (parent_id)
- carts: (user_id), (guest_token)
- orders: (order_number), (user_id), (created_at)
- payment_transactions: (order_id), (provider, provider_payment_id)
- webhook_events: unique(provider, external_event_id)
- audit_logs: (actor_user_id), (resource_type, resource_id), (created_at)

---

## 12) Migration Strategy

- Use forward-only migrations
- Add constraints in safe phases (nullable -> backfill -> non-null)
- Seed baseline:
  - roles/permissions
  - feature flags defaults
  - sample catalog data

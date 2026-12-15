CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TYPE account_role AS ENUM ('customer', 'admin');
CREATE TYPE listing_status AS ENUM ('draft', 'published', 'unlisted');
CREATE TYPE booking_status AS ENUM ('pending_payment', 'pending_confirmation', 'confirmed', 'cancelled', 'completed');
CREATE TYPE payment_method AS ENUM ('paystack', 'eft');
CREATE TYPE payment_status AS ENUM ('pending', 'processing', 'paid', 'failed', 'refunded');
CREATE TYPE stay_rate_type AS ENUM ('nightly', 'weekly', 'monthly');

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  first_name VARCHAR(80) NOT NULL,
  last_name VARCHAR(80) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  phone VARCHAR(30),
  password_hash TEXT NOT NULL,
  role account_role NOT NULL DEFAULT 'customer',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE listings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(180) NOT NULL,
  slug VARCHAR(200) NOT NULL UNIQUE,
  description TEXT NOT NULL,
  property_type VARCHAR(60) NOT NULL,
  city VARCHAR(100) NOT NULL,
  province VARCHAR(100) NOT NULL,
  address TEXT,
  bedrooms SMALLINT NOT NULL DEFAULT 1 CHECK (bedrooms >= 0),
  bathrooms NUMERIC(3,1) NOT NULL DEFAULT 1 CHECK (bathrooms >= 0),
  max_guests SMALLINT NOT NULL DEFAULT 2 CHECK (max_guests > 0),
  nightly_rate NUMERIC(12,2) NOT NULL CHECK (nightly_rate >= 0),
  weekly_rate NUMERIC(12,2) CHECK (weekly_rate >= 0),
  monthly_rate NUMERIC(12,2) CHECK (monthly_rate >= 0),
  cleaning_fee NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (cleaning_fee >= 0),
  status listing_status NOT NULL DEFAULT 'draft',
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE listing_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  alt_text VARCHAR(240),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE listing_amenities (
  listing_id UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  amenity VARCHAR(100) NOT NULL,
  PRIMARY KEY (listing_id, amenity)
);

CREATE TABLE bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_reference VARCHAR(24) NOT NULL UNIQUE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  listing_id UUID NOT NULL REFERENCES listings(id) ON DELETE RESTRICT,
  check_in DATE NOT NULL,
  check_out DATE NOT NULL,
  guests SMALLINT NOT NULL CHECK (guests > 0),
  rate_type stay_rate_type NOT NULL DEFAULT 'nightly',
  nights INTEGER NOT NULL CHECK (nights > 0),
  subtotal NUMERIC(12,2) NOT NULL CHECK (subtotal >= 0),
  cleaning_fee NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (cleaning_fee >= 0),
  total_amount NUMERIC(12,2) NOT NULL CHECK (total_amount >= 0),
  status booking_status NOT NULL DEFAULT 'pending_payment',
  customer_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (check_out > check_in)
);

CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE RESTRICT,
  method payment_method NOT NULL,
  status payment_status NOT NULL DEFAULT 'pending',
  amount NUMERIC(12,2) NOT NULL CHECK (amount >= 0),
  currency CHAR(3) NOT NULL DEFAULT 'ZAR',
  paystack_reference VARCHAR(120) UNIQUE,
  eft_reference VARCHAR(120),
  proof_image_url TEXT,
  verified_by UUID REFERENCES users(id) ON DELETE SET NULL,
  verified_at TIMESTAMPTZ,
  provider_response JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX listings_location_status_idx ON listings(city, province, status);
CREATE INDEX bookings_listing_dates_idx ON bookings(listing_id, check_in, check_out, status);
CREATE INDEX bookings_user_created_idx ON bookings(user_id, created_at DESC);
CREATE INDEX payments_booking_idx ON payments(booking_id, created_at DESC);

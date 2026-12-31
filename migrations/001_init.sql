CREATE TABLE IF NOT EXISTS leads (
  id serial PRIMARY KEY,
  "firstName" varchar(100) NOT NULL,
  "lastName" varchar(100) NOT NULL,
  phone varchar(30) NOT NULL,
  email varchar(320),
  address varchar(255) NOT NULL,
  city varchar(100) NOT NULL,
  situation text NOT NULL,
  source varchar(100) DEFAULT 'lead-capture',
  status varchar(20) NOT NULL DEFAULT 'new',
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  "updatedAt" timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS google_reviews (
  id serial PRIMARY KEY,
  "authorName" varchar(255) NOT NULL,
  "authorPhotoUrl" text,
  rating integer NOT NULL,
  text text NOT NULL,
  "relativeTimeDescription" varchar(100),
  "publishedAt" timestamptz,
  "isVisible" integer NOT NULL DEFAULT 1,
  "sortOrder" integer DEFAULT 0,
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  "updatedAt" timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS author_name_idx ON google_reviews ("authorName");

CREATE TABLE IF NOT EXISTS settings (
  key varchar(100) PRIMARY KEY,
  value text,
  "updatedAt" timestamptz NOT NULL DEFAULT now()
);

create table "purchase" ("id" text not null primary key, "userId" text references "user" ("id") on delete set null, "email" text not null default '', "product" text not null, "amount" integer, "currency" text, "status" text not null default 'paid', "createdAt" integer not null);

create index "purchase_userId_idx" on "purchase" ("userId");

create index "purchase_email_idx" on "purchase" ("email");

create table "skill_file" ("name" text not null primary key, "body" blob not null, "updatedAt" integer not null);

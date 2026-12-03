"use strict";

const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { DatabaseSync } = require("node:sqlite");

class LabStore {
  constructor(dbPath) {
    if (dbPath !== ":memory:") {
      fs.mkdirSync(path.dirname(dbPath), { recursive: true });
    }
    this.db = new DatabaseSync(dbPath);
    this.db.exec(`
      PRAGMA journal_mode=WAL;
      PRAGMA synchronous=NORMAL;
      PRAGMA foreign_keys=ON;

      CREATE TABLE IF NOT EXISTS ejs_posts (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        author TEXT NOT NULL,
        rendered_preview TEXT NOT NULL,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS validated_users (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        age INTEGER NOT NULL,
        email TEXT NOT NULL,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS mern_contacts (
        id TEXT PRIMARY KEY,
        full_name TEXT NOT NULL,
        email TEXT NOT NULL,
        topic TEXT NOT NULL,
        created_at TEXT NOT NULL
      );
    `);
  }

  savePost({ title, author }) {
    const id = "post-" + crypto.randomBytes(5).toString("hex");
    const now = new Date().toISOString();
    const rendered = `EJS::render(views/index.ejs, { title: "${title}", author: "${author}" })`;
    this.db
      .prepare("INSERT INTO ejs_posts (id, title, author, rendered_preview, created_at) VALUES (?, ?, ?, ?, ?)")
      .run(id, title, author, rendered, now);
    return { id, title, author, renderedPreview: rendered, createdAt: now };
  }

  saveValidatedUser({ name, age, email }) {
    const id = "usr-" + crypto.randomBytes(5).toString("hex");
    const now = new Date().toISOString();
    this.db
      .prepare("INSERT INTO validated_users (id, name, age, email, created_at) VALUES (?, ?, ?, ?, ?)")
      .run(id, name, age, email.toLowerCase(), now);
    return { id, name, age, email: email.toLowerCase(), createdAt: now };
  }

  saveContact({ fullName, email, topic }) {
    const id = "cnt-" + crypto.randomBytes(5).toString("hex");
    const now = new Date().toISOString();
    this.db
      .prepare("INSERT INTO mern_contacts (id, full_name, email, topic, created_at) VALUES (?, ?, ?, ?, ?)")
      .run(id, fullName, email.toLowerCase(), topic, now);
    return { id, fullName, email: email.toLowerCase(), topic, createdAt: now };
  }

  listSnapshot() {
    const posts = this.db.prepare("SELECT * FROM ejs_posts ORDER BY created_at DESC LIMIT 12").all();
    const users = this.db.prepare("SELECT * FROM validated_users ORDER BY created_at DESC LIMIT 12").all();
    const contacts = this.db.prepare("SELECT * FROM mern_contacts ORDER BY created_at DESC LIMIT 12").all();
    return {
      posts: posts.map((r) => ({ id: r.id, title: r.title, author: r.author, renderedPreview: r.rendered_preview, createdAt: r.created_at })),
      users: users.map((r) => ({ id: r.id, name: r.name, age: r.age, email: r.email, createdAt: r.created_at })),
      contacts: contacts.map((r) => ({ id: r.id, fullName: r.full_name, email: r.email, topic: r.topic, createdAt: r.created_at })),
      counts: {
        posts: this.db.prepare("SELECT COUNT(*) AS c FROM ejs_posts").get().c,
        users: this.db.prepare("SELECT COUNT(*) AS c FROM validated_users").get().c,
        contacts: this.db.prepare("SELECT COUNT(*) AS c FROM mern_contacts").get().c,
      },
    };
  }

  close() {
    this.db.close();
  }
}

module.exports = { LabStore };

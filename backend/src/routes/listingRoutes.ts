import { Router } from "express";
import sql from "../config/db.js";

const router = Router();

router.get("/", async (req, res) => {
  const city = typeof req.query.city === "string" ? req.query.city.trim() : "";
  const guests = Number(req.query.guests ?? 1);
  if (!Number.isInteger(guests) || guests < 1 || guests > 30) return res.status(400).json({ success: false, message: "Guests must be between 1 and 30." });
  try {
    const rows = city
      ? await sql`SELECT l.*, COALESCE((SELECT json_agg(json_build_object('image_url',i.image_url,'alt_text',i.alt_text) ORDER BY i.sort_order) FROM listing_images i WHERE i.listing_id=l.id),'[]'::json) AS images, COALESCE((SELECT json_agg(a.amenity ORDER BY a.amenity) FROM listing_amenities a WHERE a.listing_id=l.id),'[]'::json) AS amenities FROM listings l WHERE l.status='published' AND l.max_guests >= ${guests} AND l.city ILIKE ${"%" + city + "%"} ORDER BY l.created_at DESC`
      : await sql`SELECT l.*, COALESCE((SELECT json_agg(json_build_object('image_url',i.image_url,'alt_text',i.alt_text) ORDER BY i.sort_order) FROM listing_images i WHERE i.listing_id=l.id),'[]'::json) AS images, COALESCE((SELECT json_agg(a.amenity ORDER BY a.amenity) FROM listing_amenities a WHERE a.listing_id=l.id),'[]'::json) AS amenities FROM listings l WHERE l.status='published' AND l.max_guests >= ${guests} ORDER BY l.created_at DESC`;
    return res.json({ success: true, listings: rows });
  } catch { return res.status(500).json({ success: false, message: "Could not load accommodations." }); }
});

router.get("/:slug", async (req, res) => {
  try {
    const rows = await sql`SELECT l.*, COALESCE((SELECT json_agg(json_build_object('image_url',i.image_url,'alt_text',i.alt_text) ORDER BY i.sort_order) FROM listing_images i WHERE i.listing_id=l.id),'[]'::json) AS images, COALESCE((SELECT json_agg(a.amenity ORDER BY a.amenity) FROM listing_amenities a WHERE a.listing_id=l.id),'[]'::json) AS amenities FROM listings l WHERE l.slug=${req.params.slug} AND l.status='published' LIMIT 1`;
    if (!rows[0]) return res.status(404).json({ success: false, message: "Accommodation not found." });
    return res.json({ success: true, listing: rows[0] });
  } catch { return res.status(500).json({ success: false, message: "Could not load accommodation." }); }
});

export default router;

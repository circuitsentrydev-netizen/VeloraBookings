import { Router } from "express";
import { z } from "zod";
import sql from "../config/db.js";
import { requireAuth, requireAdmin } from "../middleware/auth.js";

const router = Router();
router.use(requireAuth, requireAdmin);

const listingSchema = z.object({
  title: z.string().trim().min(3).max(180),
  slug: z.string().trim().min(3).max(200).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().trim().min(20),
  propertyType: z.string().trim().min(1).max(60),
  city: z.string().trim().min(1).max(100),
  province: z.string().trim().min(1).max(100),
  address: z.string().trim().optional().default(""),
  bedrooms: z.number().int().min(0).max(100),
  bathrooms: z.number().min(0).max(100),
  maxGuests: z.number().int().min(1).max(100),
  nightlyRate: z.number().min(0),
  weeklyRate: z.number().min(0).nullable().optional(),
  monthlyRate: z.number().min(0).nullable().optional(),
  cleaningFee: z.number().min(0).default(0),
  status: z.enum(["draft","published","unlisted"]).default("draft"),
  imageUrls: z.array(z.string().url()).max(20).default([]),
  amenities: z.array(z.string().trim().min(1).max(100)).max(50).default([])
});

router.get("/", async (_req, res) => {
  try {
    const rows = await sql`SELECT l.*, COALESCE((SELECT json_agg(i.image_url ORDER BY i.sort_order) FROM listing_images i WHERE i.listing_id=l.id),'[]'::json) AS image_urls FROM listings l ORDER BY l.created_at DESC`;
    return res.json({ success: true, listings: rows });
  } catch { return res.status(500).json({ success: false, message: "Could not load admin listings." }); }
});

router.post("/", async (req, res) => {
  const parsed = listingSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ success: false, message: parsed.error.issues[0]?.message ?? "Invalid listing." });
  const d = parsed.data;
  try {
    const rows = await sql`INSERT INTO listings (title,slug,description,property_type,city,province,address,bedrooms,bathrooms,max_guests,nightly_rate,weekly_rate,monthly_rate,cleaning_fee,status,created_by)
      VALUES (${d.title},${d.slug},${d.description},${d.propertyType},${d.city},${d.province},${d.address},${d.bedrooms},${d.bathrooms},${d.maxGuests},${d.nightlyRate},${d.weeklyRate ?? null},${d.monthlyRate ?? null},${d.cleaningFee},${d.status},${req.authUser!.id}) RETURNING *`;
    const listing = rows[0];
    for (let i=0;i<d.imageUrls.length;i++) await sql`INSERT INTO listing_images (listing_id,image_url,sort_order) VALUES (${listing.id},${d.imageUrls[i]},${i})`;
    for (const amenity of [...new Set(d.amenities)]) await sql`INSERT INTO listing_amenities (listing_id,amenity) VALUES (${listing.id},${amenity}) ON CONFLICT DO NOTHING`;
    return res.status(201).json({ success: true, listing });
  } catch (error: any) {
    if (error?.code === "23505") return res.status(409).json({ success: false, message: "That listing slug is already in use." });
    return res.status(500).json({ success: false, message: "Could not create listing." });
  }
});

router.patch("/:id/status", async (req, res) => {
  const parsed = z.object({ status: z.enum(["draft","published","unlisted"]) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ success: false, message: "Invalid listing status." });
  try {
    const rows = await sql`UPDATE listings SET status=${parsed.data.status},updated_at=NOW() WHERE id=${req.params.id} RETURNING id,status`;
    if (!rows[0]) return res.status(404).json({ success: false, message: "Listing not found." });
    return res.json({ success: true, listing: rows[0] });
  } catch { return res.status(500).json({ success: false, message: "Could not update listing." }); }
});

export default router;

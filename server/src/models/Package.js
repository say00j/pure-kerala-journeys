import mongoose from 'mongoose';
const { Schema } = mongoose;

const image = new Schema(
  { url: { type: String, required: true, trim: true }, alt: { type: String, required: true, trim: true, maxlength: 200 } },
  { _id: false }
);
const day = new Schema(
  {
    dayLabel: { type: String, required: true, trim: true, maxlength: 20 },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, trim: true, maxlength: 800 },
  },
  { _id: false }
);

const packageSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/ },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    destinationSlug: { type: String, required: true, trim: true, lowercase: true },
    destinationName: { type: String, required: true, trim: true },
    country: { type: String, required: true, trim: true },
    region: { type: String, required: true, enum: ['Central Kerala', 'High Ranges', 'South Kerala', 'North Malabar'] },
    categories: [{ type: String, trim: true, maxlength: 40 }],
    priceInr: { type: Number, required: true, min: 1 },
    durationDays: { type: Number, required: true, min: 1, max: 60 },
    durationNights: { type: Number, required: true, min: 0, max: 60 },
    summary: { type: String, required: true, trim: true, maxlength: 300 },
    description: { type: String, required: true, trim: true, maxlength: 4000 },
    highlights: [{ type: String, trim: true, maxlength: 160 }],
    itinerary: [day],
    inclusions: [{ type: String, trim: true, maxlength: 200 }],
    exclusions: [{ type: String, trim: true, maxlength: 200 }],
    heroImage: { type: image, required: true },
    gallery: [image],
    departureDates: [{ type: Date }],
    groupSize: { type: String, trim: true, maxlength: 40 },
    difficulty: { type: String, enum: ['Easy', 'Moderate', 'Challenging'], default: 'Easy' },
    featured: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: true },
    isSample: { type: Boolean, default: false },
  },
  { timestamps: true }
);

packageSchema.index({ isPublished: 1, featured: -1, priceInr: 1 });
packageSchema.index({ destinationSlug: 1, isPublished: 1 });
packageSchema.set('toJSON', { transform: (_doc, ret) => { delete ret.__v; return ret; } });

export default mongoose.models.Package || mongoose.model('Package', packageSchema);

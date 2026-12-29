import mongoose from 'mongoose';
const { Schema } = mongoose;

const bookingSchema = new Schema(
  {
    reference: { type: String, required: true, unique: true },
    customer: { type: Schema.Types.ObjectId, ref: 'Customer', required: true },
    package: { type: Schema.Types.ObjectId, ref: 'Package', required: true },
    packageSlug: { type: String, required: true },
    departureDate: { type: Date, required: true },
    travelers: { type: Number, required: true, min: 1, max: 20 },
    pricePerPersonInr: { type: Number, required: true, min: 1 },
    totalInr: { type: Number, required: true, min: 1 },
    notes: { type: String, trim: true, maxlength: 1000 },
    status: { type: String, enum: ['pending', 'confirmed', 'cancelled'], default: 'pending' },
    isActive: { type: Boolean, default: true },
    isSample: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// One active booking per customer, package and departure: blocks duplicate submissions.
bookingSchema.index(
  { customer: 1, package: 1, departureDate: 1 },
  { unique: true, partialFilterExpression: { isActive: true } }
);
bookingSchema.index({ status: 1, createdAt: -1 });

export default mongoose.models.Booking || mongoose.model('Booking', bookingSchema);

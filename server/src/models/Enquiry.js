import mongoose from 'mongoose';
const { Schema } = mongoose;

const enquirySchema = new Schema(
  {
    customer: { type: Schema.Types.ObjectId, ref: 'Customer', required: true },
    packageSlug: { type: String, default: null },
    travelers: { type: Number, min: 1, max: 30, default: 1 },
    message: { type: String, required: true, trim: true, maxlength: 2000 },
    status: { type: String, enum: ['new', 'contacted', 'closed'], default: 'new' },
    isSample: { type: Boolean, default: false },
  },
  { timestamps: true }
);

enquirySchema.index({ customer: 1, packageSlug: 1, createdAt: -1 });
enquirySchema.index({ status: 1, createdAt: -1 });

export default mongoose.models.Enquiry || mongoose.model('Enquiry', enquirySchema);

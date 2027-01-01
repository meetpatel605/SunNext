import mongoose from 'mongoose'

const inquirySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
  phone: { type: String, trim: true, maxlength: 32, default: '' },
  service: { type: String, required: true, trim: true, maxlength: 120 },
  message: { type: String, trim: true, maxlength: 5000, default: '' },
  status: { type: String, enum: ['new', 'contacted', 'closed'], default: 'new' },
}, { timestamps: true })

export default mongoose.models.Inquiry || mongoose.model('Inquiry', inquirySchema)

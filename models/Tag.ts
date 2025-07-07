import mongoose from "mongoose";

export interface ITag extends mongoose.Document {
  name: string;
  description?: string;
}

const TagSchema = new mongoose.Schema<ITag>({
  name: {
    type: String,
    required: [true, "Please provide a tag name"],
    unique: true,
    trim: true,
    maxlength: [50, "Tag name cannot be more than 50 characters"],
    index: true,
  },
  description: {
    type: String,
    maxlength: [200, "Description cannot be more than 200 characters"],
  },
});

export default mongoose.models.Tag || mongoose.model<ITag>("Tag", TagSchema);

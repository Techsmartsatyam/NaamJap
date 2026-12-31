import mongoose, { type Document, type Model } from 'mongoose';

export interface IUser extends Document {
  name: string;
  email?: string;
  passwordHash?: string;
  mobileNumber?: string;
  mobileVerified: boolean;
  mobileVerifiedAt?: Date;
  role: 'user' | 'admin';
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new mongoose.Schema<IUser>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 60,
    },
    email: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: {
      type: String,
      select: false,
    },
    mobileNumber: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
      index: true,
    },
    mobileVerified: {
      type: Boolean,
      default: false,
    },
    mobileVerifiedAt: {
      type: Date,
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
  },
  {
    timestamps: true,
    collection: 'users',
  }
);

export const UserModel: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>('User', userSchema);

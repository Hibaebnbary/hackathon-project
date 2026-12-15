import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 30,
    },
    usernameLower: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    ageGroup: {
      type: String,
      required: true,
      enum: ['8-10', '11-13', '14-16'],
    },
    level: {
      type: Number,
      required: true,
      min: 1,
      max: 3,
      default: 1,
    },
    totalScore: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    roundNumber: {
      type: Number,
      required: true,
      default: 1,
      min: 1,
    },
    completedInRound: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    correctInRound: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    wrongInRound: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    totalAnswered: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    totalCorrect: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    totalWrong: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

userSchema.pre('validate', function setUsernameLower() {
  if (typeof this.username === 'string') {
    this.usernameLower = this.username.trim().toLowerCase();
  }
});

export default mongoose.model('User', userSchema);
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
      default: 1,
      min: 1,
      max: 3,
    },
    totalScore: {
      type: Number,
      default: 0,
      min: 0,
    },
    roundNumber: {
      type: Number,
      default: 1,
      min: 1,
    },
    completedInRound: {
      type: Number,
      default: 0,
      min: 0,
      max: 10,
    },
    correctInRound: {
      type: Number,
      default: 0,
      min: 0,
      max: 10,
    },
    wrongInRound: {
      type: Number,
      default: 0,
      min: 0,
      max: 10,
    },
    totalAnswered: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalCorrect: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalWrong: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

userSchema.pre('validate', function setUsernameLower(next) {
  if (typeof this.username === 'string') {
    this.usernameLower = this.username.trim().toLowerCase();
  }
  next();
});

export default mongoose.model('User', userSchema);
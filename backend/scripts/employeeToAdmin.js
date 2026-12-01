require("dotenv").config(); // Load .env variables
const mongoose = require("mongoose");

const MONGO_DB_URI = mongoose
  .connect(MONGO_DB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => {
    console.log("Connected to MongoDB");
    ChangeRole();
  })
  .catch((err) => {
    console.error("Error connecting to MongoDB", err);
  });

const userSchema = new mongoose.Schema({
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  phoneNumber: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["agent", "admin", "user"], required: true },
});

const User = mongoose.model("User", userSchema);

const ChangeRole = async () => {
  try {
    const uUsers = await User.updateMany(
      { role: "employee" },
      { role: "agent" },
      { new: true }
    );

    console.log(uUsers);
  } catch (err) {
    console.log("Error changing role", err);
  } finally {
    mongoose.connection.close();
  }
};

const mongoose = require("mongoose");
const User = require("./user");

async function run() {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    throw new Error("MONGO_URI environment variable is required.");
  }
  await mongoose.connect(mongoUri);
  try {
    const newUser = await User.create({ name: "Ravi", age: 34, email: "ravi.test@example.com" });
    await User.updateOne({ _id: newUser._id }, { age: 40 });
    const queried = await User.where("age").gte(18).limit(1).select("name");
    if (queried.length > 0) {
      await queried[0].save();
    }
    await User.deleteOne({ _id: newUser._id });
  } finally {
    await mongoose.connection.close();
  }
}

if (require.main === module) {
  run().catch((err) => {
    process.stderr.write(`Mongoose CRUD error: ${err.message}\n`);
    process.exitCode = 1;
  });
}

module.exports = { run };

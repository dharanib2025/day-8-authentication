import bcrypt from "bcryptjs";
const password = "rahul123";
const hashedPassword = await bcrypt.hash(password, 12);
const isMatch = await bcrypt.compare(
    "rahul12",
    hashedPassword
);
console.log(isMatch);
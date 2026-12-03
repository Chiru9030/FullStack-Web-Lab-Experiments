const express = require("express");
const path = require("node:path");

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: false }));

app.get("/", (_req, res) => {
  res.status(200).send("Express Routing & EJS Experiment Ready");
});

app.get("/users", (_req, res) => {
  res.render("index", { text123: "Chiru" });
});

app.get("/user/new", (_req, res) => {
  res.send("This is New User page");
});

const userRouter = require("./routes/users");
app.use("/users", userRouter);

const blockpostsRouter = require("./routes/blockposts");
app.use("/blockposts", blockpostsRouter);

app.use(express.static(path.join(__dirname, "public")));

if (require.main === module) {
  app.listen(PORT);
}

module.exports = app;

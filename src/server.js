const express = require("express");
const app = express();
const port = 3000;

const sequelize = require("./config/sequelize");

app.use(express.json());

const userRoutes = require("./routes/users");
app.use("/users", userRoutes);

sequelize
  .sync({ alter: true })
  .then(() => {
    console.log("Database & Tables Synced");
    app.listen(port, () => {
      console.log(`Server running on port ${port}`);
    });
  })
  .catch((err) => console.log(err));

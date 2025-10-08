import express from "express";
import { faker } from "@faker-js/faker";
import mysql from "mysql2";
import pathURLToPath, { fileURLToPath } from "url";
import path from "path";
const app = express();
import methodOverride from "method-override";

app.set("view engine", "ejs");
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
console.log(__dirname);
app.set("views", path.join(__dirname, "../views"));
app.use(express.static(path.join(__dirname, "../public")));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));

const connection = mysql.createConnection({
  host: "localhost",
  user: "root",
  database: "user_data",
  password: "VenomFury@2409",
});

app.get("/", (req, res) => {
  let len;
  let q = "Select * from user";
  connection.query(q, (err, result) => {
    if (err) throw err;
    len = result.length;
    res.render("home.ejs", { len });
  });
});

app.get("/users", (req, res) => {
  let q = "Select * from user";
  try {
    connection.query(q, (err, result) => {
      if (err) throw err;
      res.render("showUsers.ejs", { result });
    });
  } catch (err) {
    console.log(err);
    res.status(404).send(err);
  }
});
app.get("/user/:id", (req, res) => {
  const { id } = req.params;
  let q = `SELECT * FROM user WHERE id= ?`;
  try {
    connection.query(q, [id], (err, result) => {
      if (err) throw err;
      res.render("user.ejs", { user: result[0] });
    });
  } catch (err) {
    console.log(err);
    res.status(404).send(err);
  }
});

app.get("/user/update/:id", (req, res) => {
  const { id } = req.params;
  let q = `SELECT * FROM user WHERE id= ?`;
  try {
    connection.query(q, [id], (err, result) => {
      if (err) throw err;
      res.render("updateForm.ejs", { user: result[0] });
    });
  } catch (err) {
    console.log(err);
    res.status(404).send(err);
  }
});

app.patch("/user/update/:id", (req, res) => {
  console.log("patch hit");
  const { id } = req.params;
  const { username, email, password } = req.body;
  let q = `SELECT * FROM user WHERE id= ?`;
  let p = "UPDATE user SET username = ?, email = ? WHERE id = ?";
  try {
    connection.query(q, [id], (err, result) => {
      if (err) throw err;
      if (password !== result[0].password) {
        return res.status(401).send("Incorrect password");
      } else if (password === result[0].password) {
        connection.query(p, [username, email, id], (err, result) => {
          if (err) throw err;
          res.redirect("/users");
        });
      }
    });
  } catch (err) {
    console.log(err);
    res.status(500).send(err);
  }
});

app.get("/users/signup", (req, res) => {
  res.render("createUserForm.ejs", { error: null });
});

app.post("/users/signup", (req, res) => {
  let { username, email, password, confirmPassword } = req.body;
  if (password !== confirmPassword) {
    return res
      .status(400)
      .render("createUserForm.ejs", { error: "Passwords do not match" });
  }
  let id = faker.number.int({ min: 1, max: 100000 });
  let q =
    "INSERT INTO user (id, username, email, password) VALUES (?, ?, ?, ?)";
  const newUser = [id, username, email, password];
  try {
    connection.query(q, newUser, (err, result) => {
      if (err) throw err;
      let user = { id, username, email, password };
      res.render("user.ejs", { user });
    });
  } catch (err) {
    console.log(err);
    res.status(500).send(err);
  }
});

app.get("/users/delete/:id", (req, res) => {
  const { id } = req.params;
  console.log(id);
  let q = `SELECT * FROM user WHERE id= ?`;
  connection.query(q, [id], (err, result) => {
    if (err) {
      console.error("Database error:", err);
      return res.status(500).send("Internal Server Error");
    }

    if (result.length === 0) {
      return res.status(404).send("User not found");
    }

    // Use result[0] because id is unique
    const user = result[0];
    res.render("delete.ejs", { user });
  });
});

app.delete("/users/delete/:id", (req, res) => {
  const { id } = req.params;
  let q = "DELETE FROM user WHERE id = ?";
  try {
    connection.query(q, [id], (err, result) => {
      if (err) throw err;
      res.redirect("/users");
    });
  } catch {
    console.log(err);
    res.status(500).send(err);
  }
});

const PORT = 8080;
app.listen(PORT, () => {
  console.log(`Server is running on ${PORT}`);
});
// export default app;

// connection.end();

// // const createUser = () => {
// //   return [
// //     faker.number.int({ min: 1, max: 10000 }),
// //     faker.internet.username(),
// //     faker.internet.email(),
// //     faker.internet.password(),
// //   ];
// // };

import express from "express";
import cors from "cors";
import { postRouter } from "./routes/postRouter.js";
import { userRouter } from "./routes/userRouter.js";
import { authRouter } from "./routes/authRouter.js";
import { authorRouter } from "./routes/AuthorRouter.js";
const app = express();
app.use(express.json());
app.use(cors());
app.use("/v1/auth", authRouter);
app.use("/v1/user", userRouter);
app.use("/v1/post", postRouter);
app.use("/v1/author", authorRouter);
app.listen("3000", () => {
    console.log("Server running");
});
//# sourceMappingURL=index.js.map
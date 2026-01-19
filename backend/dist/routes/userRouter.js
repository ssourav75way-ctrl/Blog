import express from "express";
export const userRouter = express();
import { prisma } from "../lib/PrismaClient.js";
import bcrypt from "bcrypt";
import { authenticate } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/authorize.js";
//get the profile
userRouter.get("/profile", authenticate, async (req, res) => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.user.userId },
            select: { id: true, email: true, createdAt: true, role: { include: { role: true } } }
        });
        if (!user)
            return res.status(404).json({ message: "User not found" });
        const roles = user.role.map(r => r.role.name);
        res.json({ ...user, roles });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Failed to fetch profile" });
    }
});
//update the profile
userRouter.put("/profile", authenticate, async (req, res) => {
    try {
        const { email, password } = req.body;
        const data = {};
        if (email)
            data.email = email;
        if (password)
            data.password = await bcrypt.hash(password, 10);
        const user = await prisma.user.update({
            where: { id: req.user.userId },
            data,
            select: { id: true, email: true, createdAt: true }
        });
        res.json(user);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Failed to update profile" });
    }
});
// Get all users(only admin can access this route)
userRouter.get("/", authenticate, authorize(["ADMIN"]), async (req, res) => {
    try {
        const users = await prisma.user.findMany({
            select: { id: true, email: true, createdAt: true, role: { include: { role: true } } }
        });
        const formatted = users.map(u => ({
            id: u.id,
            email: u.email,
            createdAt: u.createdAt,
            roles: u.role.map(r => r.role.name)
        }));
        res.json(formatted);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Failed to fetch users" });
    }
});
// Get a specific user(Admin only route)
userRouter.get("/:id", authenticate, authorize(["ADMIN"]), async (req, res) => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.params.id },
            select: { id: true, email: true, createdAt: true, role: { include: { role: true } } }
        });
        if (!user)
            return res.status(404).json({ message: "User not found" });
        const roles = user.role.map(r => r.role.name);
        res.json({ ...user, roles });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Failed to fetch user" });
    }
});
//Update or change any user role (can only be done by admin)
userRouter.put("/:id", authenticate, authorize(["ADMIN"]), async (req, res) => {
    try {
        const { email, password, roles } = req.body;
        const data = {};
        if (email)
            data.email = email;
        if (password)
            data.password = await bcrypt.hash(password, 10);
        const updatedUser = await prisma.user.update({
            where: { id: req.params.id },
            data,
            select: { id: true, email: true, createdAt: true }
        });
        if (Array.isArray(roles)) {
            await prisma.userRole.deleteMany({ where: { userId: req.params.id } });
            for (const roleName of roles) {
                const role = await prisma.role.findFirst({ where: { name: roleName } });
                if (role) {
                    await prisma.userRole.create({ data: { userId: req.params.id, roleId: role.id } });
                }
            }
        }
        res.json(updatedUser);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Failed to update user" });
    }
});
userRouter.delete("/:id", authenticate, authorize(["ADMIN"]), async (req, res) => {
    try {
        await prisma.user.delete({ where: { id: req.params.id } });
        res.json({ message: "User deleted successfully" });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Failed to delete user" });
    }
});
//# sourceMappingURL=userRouter.js.map
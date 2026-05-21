export const credentialsMiddleware = (req, res, next) => {
  const { email, password } = req.body ?? {};

  if (!email?.trim() || !password?.trim()) {
    return res.status(400).json({
      message: "Email y password son obligatorios",
    });
  }

  next();
};

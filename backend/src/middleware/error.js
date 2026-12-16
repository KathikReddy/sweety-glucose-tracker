export const notFound = (req, res) => {
  res.status(404).json({
    message: "The requested resource was not found.",
  });
};

export const errorHandler = (error, req, res, next) => {
  console.error(error.message);

  if (error.type === "entity.parse.failed") {
    return res.status(400).json({
      message: "Invalid JSON request.",
    });
  }

  if (error.type === "entity.too.large") {
    return res.status(413).json({
      message: "Request body is too large.",
    });
  }

  res.status(500).json({
    message: "Something went wrong. Please try again.",
  });
};
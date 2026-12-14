export const getFieldErrorMessage = (field: {
  $error: boolean;
  $errors: { $message: unknown }[];
}) => (field.$error ? field.$errors[0]?.$message : '');

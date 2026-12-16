export function FieldError({ errors }: { errors?: string[] }) {
  if (!errors?.length) return null;
  return (
    <p className="mt-1 text-xs font-medium text-red-700" role="alert">
      {errors[0]}
    </p>
  );
}

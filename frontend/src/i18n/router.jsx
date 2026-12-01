import { forwardRef, useCallback } from "react";
import { Link as RouterLink, useNavigate as useRouterNavigate } from "react-router-dom";
import { useLanguage, localizePath } from "./LanguageContext";

export * from "react-router-dom";

export const Link = forwardRef(function Link({ to, ...rest }, ref) {
  const { language } = useLanguage();
  return <RouterLink ref={ref} to={localizePath(to, language)} {...rest} />;
});

export function useNavigate() {
  const navigate = useRouterNavigate();
  const { language } = useLanguage();
  return useCallback(
    (to, options) =>
      typeof to === "string"
        ? navigate(localizePath(to, language), options)
        : navigate(to, options),
    [navigate, language]
  );
}
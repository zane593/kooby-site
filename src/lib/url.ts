// Site-relative path -> URL under the configured base ("/install/" -> "/kooby-site/install/").
const base = import.meta.env.BASE_URL.replace(/\/+$/, '');
export const url = (path: string) => `${base}/${path.replace(/^\/+/, '')}`;

-- ResolveX Demo Reset Script (Safe & Isolated)
-- Removes ONLY explicitly marked demo records (is_demo = true).
-- Never deletes existing users, profiles, auth data, or genuine citizen complaints.

DELETE FROM public.incident_department_links WHERE is_demo = true;
DELETE FROM public.resolutions WHERE is_demo = true;
DELETE FROM public.complaints WHERE is_demo = true;
DELETE FROM public.incidents WHERE is_demo = true;

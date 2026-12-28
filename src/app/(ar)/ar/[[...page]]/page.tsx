import { routes } from "@/views/routes";

const { params, metadata, Page } = routes("ar");

export const dynamicParams = false;
export const generateStaticParams = params;
export const generateMetadata = metadata;
export default Page;

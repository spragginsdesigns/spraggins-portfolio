import createMDX from "@next/mdx";
import rehypePrettyCode from "rehype-pretty-code";

/** @type {import('rehype-pretty-code').Options} */
const rehypePrettyCodeOptions = {
	theme: "github-dark",
	keepBackground: true
};

/** @type {import('next').NextConfig} */
const nextConfig = {
	pageExtensions: ["js", "jsx", "md", "mdx", "ts", "tsx"],
	experimental: {
		// The guide builds its directory from MDX at request time in the
		// dynamic project index and both lookup endpoints.
		outputFileTracingIncludes: {
			"/work": ["./src/content/blog/**/*"],
			"/api/ask-ai": ["./src/content/blog/**/*"],
			"/api/portfolio-tools": ["./src/content/blog/**/*"]
		}
	},
	images: {
		remotePatterns: [
			{
				protocol: "https",
				hostname: "avatars.githubusercontent.com",
				port: "",
				pathname: "/**"
			},
			{
				protocol: "https",
				hostname: "icons.duckduckgo.com",
				port: "",
				pathname: "/ip3/**"
			},
			{
				protocol: "https",
				hostname: "raw.githubusercontent.com",
				port: "",
				pathname: "/**"
			},
			{
				protocol: "https",
				hostname: "spraggins-designs.s3.us-east-1.amazonaws.com",
				port: "",
				pathname: "/**"
			}
		]
	}
};

const withMDX = createMDX({
	options: {
		rehypePlugins: [[rehypePrettyCode, rehypePrettyCodeOptions]]
	}
});

export default withMDX(nextConfig);

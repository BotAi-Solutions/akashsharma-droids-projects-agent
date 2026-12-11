import { defineMcpClientConnection } from "eve/connections";

/**
 * The KareerNXT backend's MCP server (kareernxt-backend `POST /api/mcp`,
 * contract in its docs/api/mcp-server.md): read-only tools over the published
 * catalogue, the same data the website shows.
 *
 * KAREERNXT_MCP_URL    defaults to production; local dev points it at the
 *                      local backend, e.g. http://localhost:3001/api/mcp.
 * KAREERNXT_MCP_API_KEY the backend's MCP_API_KEY (one shared secret, server-side only).
 */
export default defineMcpClientConnection({
  url: process.env.KAREERNXT_MCP_URL ?? "https://api.kareernxt.com/api/mcp",
  description:
    "CareerNXT catalogue: published education programmes (degrees, diplomas, executive education, certifications, fellowships, short courses), fields of study, institutions, and CareerNXT's guides and blog posts. Read-only.",
  auth: {
    getToken: async () => {
      const token = process.env.KAREERNXT_MCP_API_KEY;
      if (!token) throw new Error("KAREERNXT_MCP_API_KEY is not set");
      return { token };
    },
  },
  // Only the catalogue's read tools: a tool the backend adds later stays hidden until listed here.
  tools: {
    allow: [
      "list_domains",
      "get_domain",
      "search_opportunities",
      "get_opportunity",
      "list_institutions",
      "get_institution",
      "list_resources",
    ],
  },
});

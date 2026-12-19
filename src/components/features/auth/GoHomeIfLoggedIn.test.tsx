import { render, screen, waitFor } from "@testing-library/react";

import { backend, callsTo, on } from "@/test/backend";
import { uid } from "@/test/ids";

import { GoHomeIfLoggedIn } from "./GoHomeIfLoggedIn";

const query = vi.hoisted(() => ({ current: "" }));
vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams(query.current) }));
const navigate = vi.hoisted(() => vi.fn<(path: string) => void>());
vi.mock("@/hooks/useFullPageNavigation", () => ({ useFullPageNavigation: () => navigate }));

const ME = "/api/context/";
const PLATFORM_ME = "/api/platform/me/";
const CONTEXT = {
  staff: {
    id: uid(1),
    name: "Sita Sharma",
    email: "sita@acme.test",
    role: "counsellor",
    colour_mode: "light",
  },
  consultancy: { name: "Acme Education" },
  modules: ["students"],
  date_display: "AD",
  support_access: null,
};
const PLATFORM_ADMIN = { platform_admin: { id: uid(2), name: "Ram", email: "ram@platform.test" } };

function renderGate(side: "office" | "platform" = "office") {
  render(
    <GoHomeIfLoggedIn side={side}>
      <h1>Log in</h1>
    </GoHomeIfLoggedIn>,
  );
}

describe("GoHomeIfLoggedIn", () => {
  beforeEach(() => {
    query.current = "";
    navigate.mockClear();
  });

  it("opens the home page, never the login page, when someone is logged in", async () => {
    const fetchFn = backend(on("GET", ME, CONTEXT));

    renderGate();

    await waitFor(() => {
      expect(navigate).toHaveBeenCalledWith("/");
    });
    expect(screen.queryByRole("heading", { name: "Log in" })).not.toBeInTheDocument();
    expect(callsTo(fetchFn, "GET", ME)).toHaveLength(1);
  });

  it("opens the Platform for a Platform Admin who is logged in", async () => {
    backend(on("GET", PLATFORM_ME, PLATFORM_ADMIN));

    renderGate("platform");

    await waitFor(() => {
      expect(navigate).toHaveBeenCalledWith("/platform");
    });
  });

  it("goes back to the page in ?next= when it is on this site", async () => {
    query.current = "next=%2Fstudents%3Fpage%3D2";
    backend(on("GET", ME, CONTEXT));

    renderGate();

    await waitFor(() => {
      expect(navigate).toHaveBeenCalledWith("/students?page=2");
    });
  });

  it.each(["next=https%3A%2F%2Fevil.example%2F", "next=%2F%2Fevil.example"])(
    "ignores a ?next= that leaves the site (%s)",
    async (search) => {
      query.current = search;
      backend(on("GET", ME, CONTEXT));

      renderGate();

      await waitFor(() => {
        expect(navigate).toHaveBeenCalledWith("/");
      });
    },
  );

  it.each([401, 404, 500])("shows the login page when the answer is %i", async (status) => {
    backend(on("GET", ME, { detail: "x" }, status));

    renderGate();

    expect(await screen.findByRole("heading", { name: "Log in" })).toBeInTheDocument();
    expect(navigate).not.toHaveBeenCalled();
  });

  it("shows nothing while it checks", () => {
    backend(() => undefined);
    vi.stubGlobal(
      "fetch",
      vi.fn(() => new Promise(() => undefined)),
    );

    renderGate();

    expect(screen.queryByRole("heading", { name: "Log in" })).not.toBeInTheDocument();
  });
});

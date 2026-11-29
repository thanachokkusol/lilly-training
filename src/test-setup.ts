import { configure } from "@testing-library/react";

// Several test files run at once and the first jsdom render is slow, so give async queries time before failing.
configure({ asyncUtilTimeout: 15000 });

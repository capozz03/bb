import { describe, expect, it } from "vitest";
import {
  createDesktopReleaseInfo,
  createDesktopUpdateFeedUrl,
  resolveDesktopUpdateSupport,
} from "../src/desktop-update-provider.js";

describe("desktop update feed url", () => {
  it.each([
    ["latest", "desktop-intel-latest"],
    ["nightly", "desktop-intel-nightly"],
  ] as const)("routes Intel %s builds to %s", (channel, releaseTag) => {
    const info = createDesktopReleaseInfo(channel, true);
    expect(info.releaseTag).toBe(releaseTag);
    expect(info.updateReleaseBaseUrl).toBe(
      `https://github.com/get-bb/bb/releases/download/${releaseTag}/`,
    );
  });

  it("routes Intel builds to a custom release repository", () => {
    const info = createDesktopReleaseInfo("latest", true, "capozz03/bb");
    expect(info.updateReleaseBaseUrl).toBe(
      "https://github.com/capozz03/bb/releases/download/desktop-intel-latest/",
    );
  });

  it("gives each platform its own feed file inside one release tag", () => {
    expect(createDesktopUpdateFeedUrl("macos")).toBe(
      "https://github.com/get-bb/bb/releases/download/desktop-latest/desktop-version.json",
    );
    expect(createDesktopUpdateFeedUrl("linux")).toBe(
      "https://github.com/get-bb/bb/releases/download/desktop-latest/desktop-version-linux.json",
    );
    expect(createDesktopUpdateFeedUrl("windows")).toBe(
      "https://github.com/get-bb/bb/releases/download/desktop-latest/desktop-version-windows.json",
    );
  });
});

const APP_IMAGE_PATH = "/home/user/Apps/bb-0.37.0-x86_64.AppImage";
const alwaysReplaceable = () => true;
const neverReplaceable = () => false;

describe("desktop update support", () => {
  it("enables both update paths on macOS", () => {
    expect(
      resolveDesktopUpdateSupport({
        canReplaceAppImage: neverReplaceable,
        env: {},
        platform: "macos",
      }),
    ).toEqual({ autoUpdate: true, versionCheck: true });
  });

  it("keeps version checks but disables auto-install on unsigned macOS builds", () => {
    expect(
      resolveDesktopUpdateSupport({
        canReplaceAppImage: neverReplaceable,
        env: { BB_DESKTOP_UNSIGNED_RELEASE: "1" },
        platform: "macos",
      }),
    ).toEqual({ autoUpdate: false, versionCheck: true });
  });

  it("checks for and installs updates on Windows", () => {
    expect(
      resolveDesktopUpdateSupport({
        canReplaceAppImage: alwaysReplaceable,
        env: { APPIMAGE: APP_IMAGE_PATH },
        platform: "windows",
      }),
    ).toEqual({ autoUpdate: true, versionCheck: true });
  });

  it("installs updates on Linux only inside an AppImage", () => {
    expect(
      resolveDesktopUpdateSupport({
        canReplaceAppImage: alwaysReplaceable,
        env: { APPIMAGE: APP_IMAGE_PATH },
        platform: "linux",
      }),
    ).toEqual({ autoUpdate: true, versionCheck: true });
    expect(
      resolveDesktopUpdateSupport({
        canReplaceAppImage: alwaysReplaceable,
        env: {},
        platform: "linux",
      }),
    ).toEqual({ autoUpdate: false, versionCheck: true });
    expect(
      resolveDesktopUpdateSupport({
        canReplaceAppImage: alwaysReplaceable,
        env: { APPIMAGE: "  " },
        platform: "linux",
      }),
    ).toEqual({ autoUpdate: false, versionCheck: true });
  });

  it("refuses to install into an AppImage it cannot replace", () => {
    const checked: Array<string> = [];

    expect(
      resolveDesktopUpdateSupport({
        canReplaceAppImage: (path) => {
          checked.push(path);
          return false;
        },
        env: { APPIMAGE: APP_IMAGE_PATH },
        platform: "linux",
      }),
    ).toEqual({ autoUpdate: false, versionCheck: true });
    expect(checked).toEqual([APP_IMAGE_PATH]);
  });
});

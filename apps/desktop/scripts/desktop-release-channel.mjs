const DESKTOP_RELEASE_CHANNEL_ENV_NAME = "BB_DESKTOP_RELEASE_CHANNEL";

export function resolveDesktopReleaseChannel(env) {
  const rawChannel = env[DESKTOP_RELEASE_CHANNEL_ENV_NAME]?.trim();
  if (rawChannel === undefined || rawChannel.length === 0) {
    return "latest";
  }
  if (rawChannel === "latest" || rawChannel === "nightly") {
    return rawChannel;
  }

  throw new Error(
    `${DESKTOP_RELEASE_CHANNEL_ENV_NAME} must be latest or nightly, got ${rawChannel}.`,
  );
}

export function resolveDesktopBuildPlatform(nodePlatform) {
  if (nodePlatform === "darwin") {
    return "macos";
  }
  if (nodePlatform === "linux") {
    return "linux";
  }
  if (nodePlatform === "win32") {
    return "windows";
  }

  throw new Error(
    `Desktop builds support darwin, linux, and win32 only, got ${nodePlatform}.`,
  );
}

export function createDesktopReleaseConfig(channel, intel = false) {
  if (channel === "nightly") {
    return {
      appId: "dev.bb.desktop.nightly",
      applicationName: "bb Nightly",
      artifactName: "bb-nightly-${version}-${arch}.${ext}",
      iconFileName: "icon-nightly.png",
      // The Linux binary name must differ from stable so both channels can be
      // installed at once without one shadowing the other on PATH.
      linuxExecutableName: "bb-nightly",
      macIconPath: "assets/icon-nightly.icns",
      releaseTag: intel ? "desktop-intel-nightly" : "desktop-nightly",
      windowsInstallName: "bb-nightly",
      updateMetadataFileNames: {
        linux: "nightly-linux.yml",
        macos: "nightly-mac.yml",
        windows: "nightly.yml",
      },
    };
  }

  return {
    appId: "dev.bb.desktop",
    applicationName: "bb",
    artifactName: "${productName}-${version}-${arch}.${ext}",
    iconFileName: "icon.png",
    linuxExecutableName: "bb",
    macIconPath: "assets/icon.icns",
    releaseTag: intel ? "desktop-intel-latest" : "desktop-latest",
    windowsInstallName: "bb",
    updateMetadataFileNames: {
      linux: "latest-linux.yml",
      macos: "latest-mac.yml",
      windows: "latest.yml",
    },
  };
}

export const DEFAULT_DESKTOP_RELEASE_REPO = "get-bb/bb";

export function resolveDesktopReleaseRepo(env) {
  const rawRepo = env.BB_DESKTOP_RELEASE_REPO?.trim();
  if (rawRepo === undefined || rawRepo.length === 0) {
    return DEFAULT_DESKTOP_RELEASE_REPO;
  }
  if (!/^[\w.-]+\/[\w.-]+$/.test(rawRepo)) {
    throw new Error(
      `BB_DESKTOP_RELEASE_REPO must be an owner/name GitHub repository, got ${rawRepo}.`,
    );
  }
  return rawRepo;
}

export function createDesktopUpdateReleaseBaseUrl(
  releaseTag,
  repo = DEFAULT_DESKTOP_RELEASE_REPO,
) {
  return `https://github.com/${repo}/releases/download/${releaseTag}/`;
}

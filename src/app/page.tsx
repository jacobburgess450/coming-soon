import { ListeningRoom } from "@/components/room/listening-room";
import { HomeIndex } from "@/components/sections/home-index";
import { scene } from "@/config/scene";
import { getProfile } from "@/db/queries/public";

/**
 * Homepage. Shows the listening room on screens that suit it (see
 * roomMediaQueries in config/scene.ts) and the simple section index elsewhere.
 * Both are in the page; CSS decides which is visible, so there is no flash or
 * layout shift, and each device only downloads the images it shows.
 */
export default async function HomePage() {
  const profile = await getProfile();
  const name = profile?.name ?? "";
  const photo = profile?.performancePhotoUrl
    ? { url: profile.performancePhotoUrl, alt: profile.performancePhotoAlt ?? `${name} performing` }
    : null;

  return (
    <>
      <div className="hidden room-desktop:block">
        <ListeningRoom layoutName="desktop" layout={scene.desktop} name={name} tagline={profile?.tagline ?? null} photo={photo} />
      </div>
      {scene.mobile ? (
        <div className="hidden room-mobile:block">
          <ListeningRoom layoutName="mobile" layout={scene.mobile} name={name} tagline={profile?.tagline ?? null} photo={photo} />
        </div>
      ) : null}
      <HomeIndex
        profile={profile}
        className={scene.mobile ? "flex room-desktop:hidden room-mobile:hidden" : "flex room-desktop:hidden"}
      />
    </>
  );
}

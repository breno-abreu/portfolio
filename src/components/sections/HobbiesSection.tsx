import { assetUrl } from '../../lib/assetUrl'

export type HobbyImage = {
  src: string
  alt: string
}

export type HobbyItem = {
  title: string
  description: string
  images: HobbyImage[]
}

export type HobbiesContent = {
  title: string
  eyebrow: string
  items: HobbyItem[]
}

type HobbiesSectionProps = {
  content: HobbiesContent
}

/*
 * Each hobby is rendered as a bento block: one text tile plus three photos.
 * The layout preset (see `.hobby-bento[data-layout]` in index.css) decides the
 * shape of each tile, so the image order in the content matters:
 *   - photo:   [landscape, portrait, portrait/square]
 *   - stage:   [portrait, portrait, landscape]
 *   - journey: [hero, landscape, landscape]
 */
const BENTO_LAYOUTS = ['photo', 'stage', 'journey'] as const
const IMAGE_AREAS = {
  photo: ['c', 'a', 'b'],
  stage: ['a', 'b', 'c'],
  journey: ['a', 'b', 'c'],
} satisfies Record<(typeof BENTO_LAYOUTS)[number], string[]>

export function HobbiesSection({ content }: HobbiesSectionProps) {
  return (
    <section id="hobbies" className="page-section" aria-labelledby="hobbies-title">
      <div className="mx-auto w-full max-w-7xl">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-green-700">
            {content.eyebrow}
          </p>
          <h2
            id="hobbies-title"
            className="section-title mt-4 text-4xl font-semibold tracking-tight sm:text-5xl"
          >
            {content.title}
          </h2>
        </div>

        <div className="mt-10 flex flex-col gap-3 sm:gap-4">
          {content.items.map((hobby, hobbyIndex) => {
            const layout = BENTO_LAYOUTS[hobbyIndex % BENTO_LAYOUTS.length]
            const areas = IMAGE_AREAS[layout]

            return (
              <article key={hobby.title} className="hobby-bento" data-layout={layout}>
                <div className="hobby-bento-text">
                  <h3 className="section-title">{hobby.title}</h3>
                  <p>{hobby.description}</p>
                </div>

                {hobby.images.slice(0, areas.length).map((image, imageIndex) => (
                  <figure
                    key={image.src}
                    className="hobby-bento-photo"
                    style={{ gridArea: areas[imageIndex] }}
                  >
                    <img src={assetUrl(image.src)} alt={image.alt} loading="lazy" draggable={false} />
                  </figure>
                ))}
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}

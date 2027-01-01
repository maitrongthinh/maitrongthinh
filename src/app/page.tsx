import { preload } from 'react-dom';
import Curtain from '@/components/shell/Curtain';
import Footer from '@/components/shell/Footer';
import Hero from '@/components/land/Hero';
import HeadBand from '@/components/head/HeadBand';
import About from '@/components/sections/About';
import Featured from '@/components/sections/Featured';
import Projects from '@/components/sections/Projects';
import Skills from '@/components/sections/Skills';
import Experience from '@/components/sections/Experience';
import GithubStats from '@/components/sections/GithubStats';
import Notes from '@/components/sections/Notes';
import Ribbon from '@/components/ui/Ribbon';
import Contact from '@/components/sections/Contact';
import { getGithubData, workIndex } from '@/lib/github';
import { land, site } from '@/content/content';

/**
 * Home page.
 *
 * One story runs through it. The page opens on an overgrown rock, the visitor burns the
 * moss off it, and over the last screen it grows back.
 *
 * Server component: the GitHub numbers are fetched here at build time and baked into
 * the HTML, so the client ships no API code and no loading state.
 */
export default async function Home() {
  const github = await getGithubData();

  // The hero plate is a client component, so without this hint the browser could not
  // see its largest image until the script had run.
  preload(land.grown, { as: 'image', fetchPriority: 'high' });

  return (
    <>
      <Curtain />

      <main id="main" className="relative">
        <Hero />
        <About />
        <div id="work">
          <Featured />
          <Projects projects={workIndex(github)} />
        </div>
        <HeadBand />
        <Skills />
        <Experience />
        <Ribbon
          items={[...(site.available ? ['Open to work'] : []), 'Write to me']}
          href="#contact"
        />
        {github.ok && <GithubStats data={github} />}
        <Notes />
        <Contact />
      </main>

      <Footer />
    </>
  );
}

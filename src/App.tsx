import { HashRouter, Route, Routes } from "react-router-dom";
import { AboutPage, BenchPage, Landing, Layout, LessonPage, PathPage, PreviewGate, ProgressPage } from "./ui/screens";

export default function App() {
  return (
    <HashRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/path" element={<PathPage />} />
          <Route path="/learn/:chapterId/:lessonId" element={<LessonPage />} />
          <Route path="/bench" element={<BenchPage />} />
          <Route path="/progress" element={<ProgressPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/preview" element={<PreviewGate />} />
        </Routes>
      </Layout>
    </HashRouter>
  );
}

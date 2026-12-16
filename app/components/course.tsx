import { getPublishedCourses, readStore } from '@/lib/store'
import CourseCard from './course-card'
import CourseTabs from './course-tabs'

export default async function CourseSection() {
  const [courses, { categories }] = await Promise.all([getPublishedCourses(), readStore()])

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
        Explore Our Course
      </h2>
      <p className="mb-6 mt-2 text-slate-600">
        Master real-world tech, coding, and digital skills with step-by-step structured paths.
      </p>

      {courses.length === 0 ? (
        <p className="text-slate-600">New courses are coming soon.</p>
      ) : (
        <CourseTabs
          categories={categories.filter(({ id }) => courses.some((c) => c.categoryId === id))}
          items={courses.map((course) => ({
            id: course.id,
            categoryId: course.categoryId,
            card: <CourseCard course={course} />,
          }))}
        />
      )}
    </section>
  )
}

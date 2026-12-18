import { notFound } from 'next/navigation'
import { requireAdmin } from '@/lib/admin-auth'
import { videosForForm } from '@/lib/bunny'
import { readStore } from '@/lib/store'
import CourseForm from '../course-form'

export default async function EditCoursePage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin()
  const { id } = await params
  const [{ categories, courses }, videos] = await Promise.all([readStore(), videosForForm()])
  const course = courses.find((item) => item.id === id)
  if (!course) notFound()

  return (
    <>
      <h1 className="mb-8 text-3xl font-bold text-slate-900">Edit course</h1>
      <CourseForm categories={categories} course={course} {...videos} />
    </>
  )
}

import { requireAdmin } from '@/lib/admin-auth'
import { videosForForm } from '@/lib/bunny'
import { readStore } from '@/lib/store'
import CourseForm from '../course-form'

export default async function NewCoursePage() {
  await requireAdmin()
  const [{ categories }, videos] = await Promise.all([readStore(), videosForForm()])

  return (
    <>
      <h1 className="mb-8 text-3xl font-bold text-slate-900">Add course</h1>
      <CourseForm categories={categories} {...videos} />
    </>
  )
}

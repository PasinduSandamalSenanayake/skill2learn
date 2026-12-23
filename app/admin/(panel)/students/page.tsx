import { requireAdmin } from '@/lib/admin-auth'
import { currentPrice, plural } from '@/lib/courses'
import { listEnrollments, type Enrollment } from '@/lib/enrollments'
import { isConnected } from '@/lib/firestore'
import { readStore } from '@/lib/store'
import { removeAccess } from '../../actions'
import DeleteButton from '../delete-button'
import AccessForm from './access-form'

const date = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'Asia/Colombo',
})

async function loadEnrollments(): Promise<Enrollment[] | null> {
  if (!isConnected) return []
  try {
    return await listEnrollments()
  } catch (error) {
    console.error(error)
    return null
  }
}

export default async function AdminStudentsPage() {
  await requireAdmin()
  const [{ courses }, enrollments] = await Promise.all([readStore(), loadEnrollments()])
  const groups = courses
    .map((course) => ({ course, students: (enrollments ?? []).filter((item) => item.courseId === course.id) }))
    .filter(({ students }) => students.length > 0)

  return (
    <div className="max-w-4xl">
      <h1 className="mb-8 text-3xl font-bold text-slate-900">Students</h1>

      <section className="mb-8 rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">Give a student access</h2>
        <p className="mb-5 mt-1 text-sm text-slate-600">
          When a student has paid for a course, enter the email they log in with. They can open the
          course straight away, once they’ve confirmed that email. Free courses don’t need this.
        </p>
        <AccessForm
          courses={courses.map((course) => ({ id: course.id, title: course.title, price: currentPrice(course) }))}
        />
      </section>

      {enrollments === null ? (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">
          The students couldn’t be loaded. Check your internet connection, then reload this page.
        </p>
      ) : groups.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 px-6 py-12 text-center text-slate-600">
          No students yet. They appear here when they open a free course, or when you give them access.
        </p>
      ) : (
        <div className="space-y-8">
          {groups.map(({ course, students }) => (
            <section key={course.id}>
              <h2 className="mb-3 flex flex-wrap items-baseline gap-x-3 text-lg font-semibold text-slate-900">
                {course.title}
                <span className="text-sm font-normal text-slate-600">{plural(students.length, 'student')}</span>
              </h2>
              <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
                {students.map((student) => (
                  <li key={student.id} className="flex flex-wrap items-center gap-x-6 gap-y-2 p-4">
                    <div className="min-w-0 flex-1 basis-64 [overflow-wrap:anywhere]">
                      <p className="font-semibold text-slate-900">{student.email}</p>
                      <p className="mt-0.5 text-sm text-slate-600">
                        {[
                          student.name,
                          student.via === 'admin' ? 'Added by you' : 'Joined the free course',
                          date.format(student.createdAt),
                        ]
                          .filter(Boolean)
                          .join(' • ')}
                      </p>
                    </div>
                    <DeleteButton
                      action={removeAccess}
                      id={student.id}
                      name={`${student.email} from ${course.title}`}
                      label="Remove"
                      confirmLabel="Remove access"
                      busyLabel="Removing…"
                    />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}

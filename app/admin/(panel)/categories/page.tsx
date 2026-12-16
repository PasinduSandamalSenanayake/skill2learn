import { requireAdmin } from '@/lib/admin-auth'
import { readStore } from '@/lib/store'
import { deleteCategory } from '../../actions'
import DeleteButton from '../delete-button'
import CategoryForm from './category-form'

export default async function AdminCategoriesPage() {
  await requireAdmin()
  const { categories, courses } = await readStore()

  return (
    <div className="max-w-3xl">
      <h1 className="mb-8 text-3xl font-bold text-slate-900">Categories</h1>

      <section className="mb-8 rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">Add a category</h2>
        <CategoryForm />
      </section>

      {categories.length > 0 && (
        <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
          {categories.map((category) => {
            const count = courses.filter((course) => course.categoryId === category.id).length
            return (
              <li key={category.id} className="flex flex-wrap items-start gap-x-6 gap-y-2 p-4">
                <div className="min-w-0 flex-1 basis-72">
                  <CategoryForm category={category} />
                </div>
                <span className="py-2 text-sm text-slate-600">
                  {count} {count === 1 ? 'course' : 'courses'}
                </span>
                <div className="py-2">
                  <DeleteButton action={deleteCategory} id={category.id} name={category.name} />
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

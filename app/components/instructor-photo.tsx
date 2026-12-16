import Image from 'next/image'
import { initials } from '@/lib/courses'

/** A small round photo, or the instructor's initials when there is no photo. */
export default function InstructorPhoto({ name, photo }: { name: string; photo: string }) {
  return (
    <span className="relative flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-emerald-100 text-xs font-bold text-emerald-800">
      {photo ? (
        <Image src={photo} alt={name} fill sizes="32px" className="object-cover" />
      ) : (
        <span aria-hidden="true">{initials(name)}</span>
      )}
    </span>
  )
}

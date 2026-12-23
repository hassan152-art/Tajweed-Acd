// Tables the admin can edit, and which columns it may write.
// Anything not listed here can't be changed through the API.
export const resources = {
  courses: {
    cols: ['slug', 'title', 'category', 'layout', 'pill', 'tagline', 'summary', 'photo', 'color', 'facts', 'stats', 'outcomes', 'levels', 'why', 'faqs', 'times', 'home', 'sort', 'published'],
    json: ['facts', 'stats', 'outcomes', 'levels', 'why', 'faqs'],
    order: 'sort, id',
  },
  teachers: {
    cols: ['slug', 'name', 'gender', 'title', 'photo', 'teaches', 'intro', 'bio', 'languages', 'subjects', 'islamic', 'education', 'experience', 'experience_years', 'joined_year', 'sample', 'sort', 'published'],
    json: ['languages', 'subjects', 'islamic', 'education', 'experience'],
    order: 'sort, id',
  },
  reviews: {
    cols: ['author', 'relation', 'body', 'video_url', 'teacher_id', 'course', 'sample', 'sort', 'published'],
    order: 'sort, id',
  },
  plans: {
    cols: ['name', 'subtitle', 'rate', 'unit', 'features', 'options', 'highlight', 'sort', 'published'],
    json: ['features', 'options'],
    order: 'sort, id',
  },
  modules: { cols: ['title', 'sub', 'color', 'photo', 'sort'], order: 'sort, id' },
  sessions: {
    cols: ['module_id', 'n', 'title', 'who', 'topic', 'explore', 'takeaway', 'activity', 'how', 'refs'],
    order: 'n, id',
  },
  names: { cols: ['arabic', 'name', 'meaning', 'sort'], order: 'sort, id' },
  // Parent portal. A parent's password is never sent back: it is set only by POST /api/admin/parents/:id/password.
  parents: {
    cols: ['name', 'email', 'phone', 'active', 'note'],
    lower: ['email'],
    select: 'id, name, email, phone, active, must_change, note, last_login, created_at, (password_hash <> \'\') as has_login',
    order: 'name, id',
  },
  students: {
    cols: ['parent_id', 'name', 'gender', 'age', 'course_id', 'teacher_id', 'level', 'class_days', 'class_time', 'schedule', 'class_link', 'class_fee', 'fee_currency', 'status', 'started_on', 'note'],
    json: ['class_days'],
    order: 'name, id',
  },
  reports: {
    cols: ['student_id', 'day', 'attendance', 'lesson', 'homework', 'teacher_note', 'stars'],
    order: 'day desc, id desc',
  },
  materials: { cols: ['title', 'kind', 'url', 'course_id', 'student_id', 'note', 'sort'], order: 'sort, id' },
  fees: { cols: ['parent_id', 'student_id', 'month', 'amount', 'currency', 'status', 'paid_on', 'note'], order: 'created_at desc, id desc' },
  // Bookings come from the website forms; the admin only updates their status and notes.
  bookings: { cols: ['status', 'admin_note'], order: 'created_at desc', noCreate: true },
}

// Turns a request body into column names and values, keeping only allowed columns.
export function pick(resource, body) {
  const cols = []
  const values = []
  for (const col of resource.cols) {
    if (!(col in body)) continue
    let v = body[col]
    if (resource.json?.includes(col)) v = JSON.stringify(Array.isArray(v) ? v : [])
    // A number left empty: these columns must hold a number, so empty means 0; the others are stored as empty (null)
    else if ((v === '' || v === undefined) && /^(sort|rate|amount)$/.test(col)) v = 0
    else if ((v === '' || v === undefined) && /(_id|_year|_years|_on$|_fee$|^n$|^age$|^stars$|^day$)/.test(col)) v = col === 'day' ? undefined : null
    else if (resource.lower?.includes(col)) v = String(v ?? '').trim().toLowerCase()
    if (v === undefined) continue
    cols.push(col)
    values.push(v)
  }
  return { cols, values }
}

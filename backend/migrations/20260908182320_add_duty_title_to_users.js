exports.up = function(knex) {
  return knex.schema.alterTable('users', (table) => {
    table.string('duty_title')
  })
}

exports.down = function(knex) {
  return knex.schema.alterTable('users', (table) => {
    table.dropColumn('duty_title')
  })
}
exports.up = function(knex) {
  return knex.schema.alterTable('events', (table) => {
    table.time('end_time').nullable()
  })
}

exports.down = function(knex) {
  return knex.schema.alterTable('events', (table) => {
    table.dropColumn('end_time')
  })
}
exports.up = function(knex) {
  return knex.schema.alterTable('events', (table) => {
    table.string('theme').nullable()
  })
}

exports.down = function(knex) {
  return knex.schema.alterTable('events', (table) => {
    table.dropColumn('theme')
  })
}
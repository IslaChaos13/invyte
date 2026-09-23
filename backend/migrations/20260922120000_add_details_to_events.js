exports.up = function(knex) {
  return knex.schema.alterTable('events', (table) => {
    table.string('type').nullable()
    table.string('attire').nullable()
    table.boolean('has_meals').notNullable().defaultTo(false)
    table.specificType('meals', 'text[]').notNullable().defaultTo('{}')
  })
}

exports.down = function(knex) {
  return knex.schema.alterTable('events', (table) => {
    table.dropColumn('type')
    table.dropColumn('attire')
    table.dropColumn('has_meals')
    table.dropColumn('meals')
  })
}

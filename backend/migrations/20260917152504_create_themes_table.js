exports.up = function(knex) {
  return knex.schema.createTable('themes', (table) => {
    table.increments('id').primary()

    table.string('name').notNullable()
    table.string('description')
    table.string('css_file').notNullable()

    table.timestamps(true, true)
  })
}

exports.down = function(knex) {
  return knex.schema.dropTable('themes')
}
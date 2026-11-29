#!/usr/bin/env bash
set -e

# Creates each microservice database if it doesn't already exist
create_database_if_not_exists() {
  local database=$1
  echo "Checking / creating database '$database'..."
  psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" <<-EOSQL
    SELECT 'CREATE DATABASE $database'
    WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = '$database')\gexec
    GRANT ALL PRIVILEGES ON DATABASE $database TO "$POSTGRES_USER";
EOSQL
}

if [ -n "$POSTGRES_MULTIPLE_DATABASES" ]; then
  echo "Multiple database creation requested: $POSTGRES_MULTIPLE_DATABASES"
  for db in $(echo $POSTGRES_MULTIPLE_DATABASES | tr ',' ' '); do
    create_database_if_not_exists $db
  done
  echo "Multiple databases created successfully."
else
  create_database_if_not_exists "precisionauto_auth"
  create_database_if_not_exists "precisionauto_booking"
  create_database_if_not_exists "precisionauto_records"
  create_database_if_not_exists "precisionauto_billing"
fi
